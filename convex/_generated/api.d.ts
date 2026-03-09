/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type * as academic from "../academic.js";
import type * as auth from "../auth.js";
import type * as classes from "../classes.js";
import type * as consultation from "../consultation.js";
import type * as events from "../events.js";
import type * as lecturers from "../lecturers.js";
import type * as news from "../news.js";
import type * as notifications from "../notifications.js";
import type * as seed from "../seed.js";
import type * as student from "../student.js";

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";

declare const fullApi: ApiFromModules<{
  academic: typeof academic;
  auth: typeof auth;
  classes: typeof classes;
  consultation: typeof consultation;
  events: typeof events;
  lecturers: typeof lecturers;
  news: typeof news;
  notifications: typeof notifications;
  seed: typeof seed;
  student: typeof student;
}>;

/**
 * A utility for referencing Convex functions in your app's public API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = api.myModule.myFunction;
 * ```
 */
export declare const api: FilterApi<
  typeof fullApi,
  FunctionReference<any, "public">
>;

/**
 * A utility for referencing Convex functions in your app's internal API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = internal.myModule.myFunction;
 * ```
 */
export declare const internal: FilterApi<
  typeof fullApi,
  FunctionReference<any, "internal">
>;

export declare const components: {};
