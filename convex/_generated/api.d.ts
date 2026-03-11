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
import type * as attendance from "../attendance.js";
import type * as auth from "../auth.js";
import type * as checkGPA from "../checkGPA.js";
import type * as classes from "../classes.js";
import type * as consultation from "../consultation.js";
import type * as events from "../events.js";
import type * as invoices from "../invoices.js";
import type * as lecturers from "../lecturers.js";
import type * as news from "../news.js";
import type * as notifications from "../notifications.js";
import type * as seed from "../seed.js";
import type * as seedScreenshot from "../seedScreenshot.js";
import type * as student from "../student.js";
import type * as syncStudents from "../syncStudents.js";
import type * as testGrade from "../testGrade.js";

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";

declare const fullApi: ApiFromModules<{
  academic: typeof academic;
  attendance: typeof attendance;
  auth: typeof auth;
  checkGPA: typeof checkGPA;
  classes: typeof classes;
  consultation: typeof consultation;
  events: typeof events;
  invoices: typeof invoices;
  lecturers: typeof lecturers;
  news: typeof news;
  notifications: typeof notifications;
  seed: typeof seed;
  seedScreenshot: typeof seedScreenshot;
  student: typeof student;
  syncStudents: typeof syncStudents;
  testGrade: typeof testGrade;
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
