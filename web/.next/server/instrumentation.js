"use strict";
/*
 * ATTENTION: An "eval-source-map" devtool has been used.
 * This devtool is neither made for production nor for readable output files.
 * It uses "eval()" calls to create a separate source file with attached SourceMaps in the browser devtools.
 * If you are trying to read the output file, select a different devtool (https://webpack.js.org/configuration/devtool/)
 * or disable the default devtool with "devtool: false".
 * If you are looking for production-ready output files, see mode: "production" (https://webpack.js.org/configuration/mode/).
 */
(() => {
var exports = {};
exports.id = "instrumentation";
exports.ids = ["instrumentation"];
exports.modules = {

/***/ "(instrument)/./instrumentation.ts":
/*!****************************!*\
  !*** ./instrumentation.ts ***!
  \****************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

eval("__webpack_require__.r(__webpack_exports__);\n/* harmony export */ __webpack_require__.d(__webpack_exports__, {\n/* harmony export */   register: () => (/* binding */ register)\n/* harmony export */ });\n/**\n * B-33: run job recovery once, explicitly, when the Next server boots.\n * The runner no longer performs recovery as an import side effect, so `next\n * build`, HMR and route imports can never mark a live long-running render as\n * failed.\n */ async function register() {\n    if (false) {}\n    const { recoverJobs } = await Promise.all(/*! import() */[__webpack_require__.e(\"vendor-chunks/next\"), __webpack_require__.e(\"_instrument_lib_runner_ts\")]).then(__webpack_require__.bind(__webpack_require__, /*! ./lib/runner */ \"(instrument)/./lib/runner.ts\"));\n    const { recovered } = recoverJobs();\n    if (recovered > 0) {\n        console.warn(`[runner] recovered ${recovered} job(s) without a live child process`);\n    }\n}\n//# sourceURL=[module]\n//# sourceMappingURL=data:application/json;charset=utf-8;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiKGluc3RydW1lbnQpLy4vaW5zdHJ1bWVudGF0aW9uLnRzIiwibWFwcGluZ3MiOiI7Ozs7QUFBQTs7Ozs7Q0FLQyxHQUNNLGVBQWVBO0lBQ3BCLElBQUlDLEtBQXFDLEVBQUUsRUFBTztJQUNsRCxNQUFNLEVBQUVHLFdBQVcsRUFBRSxHQUFHLE1BQU0scU9BQXNCO0lBQ3BELE1BQU0sRUFBRUMsU0FBUyxFQUFFLEdBQUdEO0lBQ3RCLElBQUlDLFlBQVksR0FBRztRQUNqQkMsUUFBUUMsSUFBSSxDQUFDLENBQUMsbUJBQW1CLEVBQUVGLFVBQVUsb0NBQW9DLENBQUM7SUFDcEY7QUFDRiIsInNvdXJjZXMiOlsiL1VzZXJzL2R1b25nZGV2L0Rlc2t0b3AveXQvdmlldG5hbS1uZXdzLXN0YXJ0ZXIvd2ViL2luc3RydW1lbnRhdGlvbi50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKipcbiAqIEItMzM6IHJ1biBqb2IgcmVjb3Zlcnkgb25jZSwgZXhwbGljaXRseSwgd2hlbiB0aGUgTmV4dCBzZXJ2ZXIgYm9vdHMuXG4gKiBUaGUgcnVubmVyIG5vIGxvbmdlciBwZXJmb3JtcyByZWNvdmVyeSBhcyBhbiBpbXBvcnQgc2lkZSBlZmZlY3QsIHNvIGBuZXh0XG4gKiBidWlsZGAsIEhNUiBhbmQgcm91dGUgaW1wb3J0cyBjYW4gbmV2ZXIgbWFyayBhIGxpdmUgbG9uZy1ydW5uaW5nIHJlbmRlciBhc1xuICogZmFpbGVkLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gcmVnaXN0ZXIoKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChwcm9jZXNzLmVudi5ORVhUX1JVTlRJTUUgIT09IFwibm9kZWpzXCIpIHJldHVybjtcbiAgY29uc3QgeyByZWNvdmVySm9icyB9ID0gYXdhaXQgaW1wb3J0KFwiLi9saWIvcnVubmVyXCIpO1xuICBjb25zdCB7IHJlY292ZXJlZCB9ID0gcmVjb3ZlckpvYnMoKTtcbiAgaWYgKHJlY292ZXJlZCA+IDApIHtcbiAgICBjb25zb2xlLndhcm4oYFtydW5uZXJdIHJlY292ZXJlZCAke3JlY292ZXJlZH0gam9iKHMpIHdpdGhvdXQgYSBsaXZlIGNoaWxkIHByb2Nlc3NgKTtcbiAgfVxufVxuIl0sIm5hbWVzIjpbInJlZ2lzdGVyIiwicHJvY2VzcyIsImVudiIsIk5FWFRfUlVOVElNRSIsInJlY292ZXJKb2JzIiwicmVjb3ZlcmVkIiwiY29uc29sZSIsIndhcm4iXSwiaWdub3JlTGlzdCI6W10sInNvdXJjZVJvb3QiOiIifQ==\n//# sourceURL=webpack-internal:///(instrument)/./instrumentation.ts\n");

/***/ }),

/***/ "node:child_process":
/*!*************************************!*\
  !*** external "node:child_process" ***!
  \*************************************/
/***/ ((module) => {

module.exports = require("node:child_process");

/***/ }),

/***/ "node:fs":
/*!**************************!*\
  !*** external "node:fs" ***!
  \**************************/
/***/ ((module) => {

module.exports = require("node:fs");

/***/ }),

/***/ "node:path":
/*!****************************!*\
  !*** external "node:path" ***!
  \****************************/
/***/ ((module) => {

module.exports = require("node:path");

/***/ }),

/***/ "node:sqlite":
/*!******************************!*\
  !*** external "node:sqlite" ***!
  \******************************/
/***/ ((module) => {

module.exports = require("node:sqlite");

/***/ }),

/***/ "node:util":
/*!****************************!*\
  !*** external "node:util" ***!
  \****************************/
/***/ ((module) => {

module.exports = require("node:util");

/***/ })

};
;

// load runtime
var __webpack_require__ = require("./webpack-runtime.js");
__webpack_require__.C(exports);
var __webpack_exec__ = (moduleId) => (__webpack_require__(__webpack_require__.s = moduleId))
var __webpack_exports__ = (__webpack_exec__("(instrument)/./instrumentation.ts"));
module.exports = __webpack_exports__;

})();