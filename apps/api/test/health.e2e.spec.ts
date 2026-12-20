import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { Test, TestingModule } from "@nestjs/testing";
import request from "supertest";
import { AppModule } from "../src/app.module.js";

let app: Awaited<ReturnType<TestingModule["createNestApplication"]>>;

before(async () => {
  const moduleRef = await Test.createTestingModule({
    imports: [AppModule],
  }).compile();

  app = moduleRef.createNestApplication();
  app.setGlobalPrefix("api/v1");
  await app.init();
});

after(async () => {
  await app.close();
});

test("exposes an API liveness response at the versioned health endpoint", async () => {
  const response = await request(app.getHttpServer())
    .get("/api/v1/health")
    .expect(200);

  assert.deepEqual(response.body, { status: "ok" });
});
