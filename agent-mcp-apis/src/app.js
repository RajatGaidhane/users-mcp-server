import Koa from "koa";
import Router from "@koa/router";
import bodyParser from "koa-bodyparser";
import { UserRepository } from "./user-repository.js";
import { UserService } from "./user-service.js";
import { AppError } from "./errors.js";
import { errorResponse, successResponse } from "./utils.js";

const app = new Koa();
const router = new Router();
const userService = new UserService(new UserRepository());

app.use(bodyParser());

app.use(async (ctx, next) => {
  try {
    await next();
  } catch (error) {
    if (error instanceof AppError) {
      ctx.status = error.status;
      ctx.body = errorResponse(error.message, error.errorCode);
      return;
    }

    console.error("Unhandled error", error);
    ctx.status = 500;
    ctx.body = errorResponse("Internal server error", "INTERNAL_SERVER_ERROR");
  }
});

router.get("/health", (ctx) => {
  ctx.body = successResponse("Service is healthy", { status: "ok" });
});

router.post("/users", async (ctx) => {
  const user = await userService.createUser(ctx.request.body);
  ctx.status = 201;
  ctx.body = successResponse("User created successfully", user);
});

router.get("/users/:id", async (ctx) => {
  const user = await userService.getUserById(ctx.params.id);
  ctx.body = successResponse("User fetched successfully", user);
});

router.get("/users", async (ctx) => {
  const users = await userService.listUsers();
  ctx.body = successResponse("Users fetched successfully", users);
});

router.put("/users/:id", async (ctx) => {
  const user = await userService.updateUser(ctx.params.id, ctx.request.body);
  ctx.body = successResponse("User updated successfully", user);
});

router.delete("/users/:id", async (ctx) => {
  const result = await userService.deleteUser(ctx.params.id);
  ctx.body = successResponse("User deleted successfully", result);
});

app.use(router.routes());
app.use(router.allowedMethods());

export { app };
