
import test from "node:test";
import assert from "node:assert/strict";
import {CHARGE_MS,chainAction,clamp,ionComponents,registerIonCanticle,transferStage} from "../engine/ion.js";
import {splitToX,threshold} from "../engine/counterforce.js";
test("Counterforce maps its complete physical domain and inclusive thresholds",()=>{assert.equal(splitToX(0),136);assert.equal(splitToX(50),320);assert.equal(splitToX(100),504);assert.deepEqual([26,27,73,74].map(threshold),["lattice","balanced","balanced","filament"]);assert.equal(splitToX(-2),136)});
test("Transfer breakpoints are actual discrete milestones",()=>assert.deepEqual([0,23,24,55,56,83,84,99,100].map(transferStage),[0,0,1,1,2,2,3,3,4]));
test("Chain can only grow at an edge, remove an edge or preserve state",()=>{assert.deepEqual(chainAction(2,2,0),[2,2]);assert.deepEqual(chainAction(2,2,1),[1,2]);assert.deepEqual(chainAction(1,2,3),[1,3]);assert.deepEqual(chainAction(1,3,2),[1,3]);assert.deepEqual(chainAction(1,3,1),[2,3]);assert.deepEqual(chainAction(2,2,2),[2,2])});
test("Charge threshold and numeric bounds stay fixed",()=>{assert.equal(CHARGE_MS,650);assert.equal(clamp(NaN),0);assert.equal(clamp(150),100)});
test("Registration is idempotent and import is safe without a DOM",()=>{const seen=new Map();const registry={get:seen.get.bind(seen),define:seen.set.bind(seen)};assert.equal(registerIonCanticle(),false);registerIonCanticle(registry);registerIonCanticle(registry);assert.deepEqual([...seen.keys()],Object.keys(ionComponents))});
