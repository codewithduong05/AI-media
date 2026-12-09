import {readFileSync} from "node:fs";
import {describe,it,expect} from "vitest";
import {parseDailyPack,normalizeVerifyReport} from "../lib/pipeline-adapter";
import {nextStep,PIPELINE_STEPS} from "../lib/pipeline-state";

describe("pipeline adapters",()=>{
 it("keeps two daily-pack story items separate",()=>{const stories=parseDailyPack(readFileSync("tests/fixtures/one-click/daily-pack.md","utf8"));expect(stories).toHaveLength(2);expect(stories[0].title).toContain("Story Alpha");expect(stories[1].title).toContain("Story Beta");expect(stories[0].sources).not.toEqual(stories[1].sources)});
 it("does not invent verification status",()=>{expect(normalizeVerifyReport("No status present").status).toBe("needs_human_review");expect(normalizeVerifyReport("verification_status: disputed").status).toBe("disputed");expect(normalizeVerifyReport("status: confirmed\nstatus: disputed").status).toBe("needs_human_review")});
 it("continues only to the next persisted step",()=>{expect(nextStep("candidate-approval")).toBe("write-news");expect(PIPELINE_STEPS.at(-1)).toBe("complete")});
});
