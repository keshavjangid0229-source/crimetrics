import test from "node:test";
import assert from "node:assert/strict";
import {existsSync,readFileSync} from "node:fs";
test("dashboard views",()=>{for(const path of ["", "national", "states", "categories", "population", "geography", "models", "quality", "methodology"]) assert.ok(existsSync("src/app/dashboard/"+path+"/page.tsx"))});
test("demo uses only synthetic records",()=>{const code=readFileSync("src/hooks/useApi.ts","utf8");assert.ok(code.includes("sample(path)"));assert.doesNotMatch(code,/fetch\(|SERVICE_TOKEN|API_ORIGIN|RESEARCH_PASSWORD/)});
