import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { AddressInfo } from 'node:net';
import { Server } from 'node:http';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

let mongo: MongoMemoryServer;
let server: Server;
let base: string;
let User: typeof import('../src/models/User').User;
let manager: any, engineer: any, demoManager: any, demoEngineer: any;

const call = async (path: string, token?: string, method = 'GET', body?: unknown) => {
  const res = await fetch(base + path, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await res.text();
  return { status: res.status, text, json: text ? JSON.parse(text) : null };
};
const login = async (email: string) =>
  (await call('/auth/login', undefined, 'POST', { email, password: 'test-password' })).json;

before(async () => {
  mongo = await MongoMemoryServer.create();
  process.env.MONGO_URI = mongo.getUri();
  process.env.JWT_SECRET = 'only-for-tests';
  const app = (await import('../src/app')).default;
  ({ User } = await import('../src/models/User'));
  const { connectDb } = await import('../src/db');
  const { insertSampleData } = await import('../src/utils/seedData');
  await connectDb();
  await insertSampleData();
  const password = await bcrypt.hash('test-password', 4);
  await User.create([
    { email: 'boss@test.example', name: 'Boss', role: 'manager', password },
    { email: 'eng@test.example', name: 'Eng', role: 'engineer', maxCapacity: 100, password },
  ]);
  server = app.listen(0);
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}/api`;
  manager = await login('boss@test.example');
  engineer = await login('eng@test.example');
  demoManager = (await call('/auth/demo', undefined, 'POST', { role: 'manager' })).json;
  demoEngineer = (await call('/auth/demo', undefined, 'POST', { role: 'engineer' })).json;
});

after(async () => {
  server?.close();
  await mongoose.disconnect();
  await mongo?.stop();
});

test('no response contains a password hash', async () => {
  for (const s of [manager, engineer, demoManager]) assert.ok(s.token && !('password' in s.user));
  for (const path of ['/engineers', '/auth/profile']) {
    assert.doesNotMatch((await call(path, manager.token)).text, /password|\$2[aby]\$/);
  }
});

test('login rejects wrong passwords, query objects and password login for demo users', async () => {
  const attempt = (email: unknown, password: unknown) => call('/auth/login', undefined, 'POST', { email, password });
  assert.equal((await attempt('boss@test.example', 'nope')).status, 401);
  assert.equal((await attempt({ $gt: '' }, 'test-password')).status, 400);
  assert.equal((await attempt('manager@demo.example', '')).status, 401);
});

test('requests without a valid token are rejected', async () => {
  for (const path of ['/engineers', '/projects', '/assignments', '/auth/profile']) {
    assert.equal((await call(path)).status, 401);
    assert.equal((await call(path, 'bad-token')).status, 401);
  }
});

test('an engineer cannot become a manager', async () => {
  const res = await call('/auth/profile', engineer.token, 'PATCH', { name: 'New name', role: 'manager', isDemo: true, maxCapacity: 1 });
  assert.equal(res.status, 200);
  const saved = await User.findById(engineer.user._id);
  assert.deepEqual([saved!.name, saved!.role, saved!.isDemo, saved!.maxCapacity], ['New name', 'engineer', false, 100]);
});

test('engineers cannot use manager actions or see other people', async () => {
  const { json: projects } = await call('/projects', engineer.token);
  const { json: all } = await call('/assignments', manager.token);
  assert.equal((await call('/engineers', engineer.token)).status, 403);
  assert.equal((await call('/projects', engineer.token, 'POST', {})).status, 403);
  assert.equal((await call(`/projects/${projects[0]._id}`, engineer.token, 'PATCH', { name: 'x' })).status, 403);
  assert.equal((await call('/assignments', engineer.token, 'POST', {})).status, 403);
  assert.equal((await call(`/assignments/${all[0]._id}`, engineer.token, 'DELETE')).status, 403);
  assert.equal((await call(`/engineers/${demoEngineer.user._id}/capacity`, engineer.token)).status, 403);
  assert.deepEqual((await call('/assignments', engineer.token)).json, []);
  const own = (await call('/assignments', demoEngineer.token)).json;
  assert.equal(own.length, 2);
  assert.ok(own.every((a: any) => a.engineerId._id === demoEngineer.user._id));
});

test('demo accounts can read but not change anything', async () => {
  const { json: engineers, status } = await call('/engineers', demoManager.token);
  assert.equal(status, 200);
  assert.ok(engineers.length >= 4);
  assert.equal((await call('/projects', demoManager.token, 'POST', { name: 'x' })).status, 403);
  assert.equal((await call('/auth/profile', demoManager.token, 'PATCH', { name: 'x' })).status, 403);
});

test('a manager can create, edit and assign, and capacity is real', async () => {
  const project = await call('/projects', manager.token, 'POST', {
    name: 'P', description: 'D', requiredSkills: ['React'], status: 'active', teamSize: 1, managerId: engineer.user._id,
  });
  assert.equal(project.status, 201);
  assert.equal(project.json.managerId, manager.user._id);
  assert.equal((await call(`/projects/${project.json._id}`, manager.token, 'PATCH', { name: 'P2' })).json.name, 'P2');

  const day = 86400000;
  const body = {
    engineerId: engineer.user._id, projectId: project.json._id, role: 'Dev', allocationPercentage: 35,
    startDate: new Date(Date.now() - day), endDate: new Date(Date.now() + day),
  };
  const created = await call('/assignments', manager.token, 'POST', body);
  assert.equal(created.status, 201);
  const found = (await call('/engineers', manager.token)).json.find((e: any) => e._id === engineer.user._id);
  assert.equal(found.currentCapacity, 35);

  assert.equal((await call('/assignments', manager.token, 'POST', { ...body, allocationPercentage: 500 })).status, 400);
  assert.equal((await call('/assignments', manager.token, 'POST', { ...body, endDate: new Date(0) })).status, 400);
  assert.equal((await call(`/assignments/${created.json._id}`, manager.token, 'PUT', { allocationPercentage: 50 })).json.allocationPercentage, 50);
  assert.equal((await call(`/assignments/${created.json._id}`, manager.token, 'DELETE')).status, 204);
});

test('bad ids and unknown routes give clear errors', async () => {
  assert.equal((await call('/projects/not-an-id', manager.token)).status, 400);
  assert.equal((await call('/nothing-here', manager.token)).status, 404);
});
