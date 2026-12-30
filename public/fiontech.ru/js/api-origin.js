"use strict";

const fiontechApi = location.origin === "https://fiontech.ru" ? "https://blog.sulfurfun.ru/api/v2" :
  location.origin === "http://127.0.0.1:18725" ? "/api/v2" :
  ["http://127.0.0.1:18722", "http://localhost:18722"].includes(location.origin) ? "http://127.0.0.1:18723/api/v2" : null;
