import { describe, expect, it } from "vitest";
import {
  isLoopbackHost, isPrivateNetworkHost, resolvePublicBaseUrl,
} from "./publicUrl";

describe("resolvePublicBaseUrl", () => {
  it("uses the configured public URL when it is a real public domain", () => {
    expect(resolvePublicBaseUrl("https://museum.example", "http://localhost:5173"))
      .toEqual({ origin: "https://museum.example", source: "configured" });
  });

  it("prefers the current LAN origin over a configured localhost URL", () => {
    expect(resolvePublicBaseUrl("http://localhost:5173", "http://192.168.1.61:5173"))
      .toEqual({ origin: "http://192.168.1.61:5173", source: "lan" });
  });

  it("keeps the configured URL when the current origin is also localhost", () => {
    expect(resolvePublicBaseUrl("http://localhost:4000", "http://localhost:5173"))
      .toEqual({ origin: "http://localhost:4000", source: "configured" });
  });

  it("falls back to the current origin when nothing is configured", () => {
    expect(resolvePublicBaseUrl("", "http://192.168.1.61:5173"))
      .toEqual({ origin: "http://192.168.1.61:5173", source: "lan" });
    expect(resolvePublicBaseUrl(undefined, "http://localhost:5173"))
      .toEqual({ origin: "http://localhost:5173", source: "current" });
  });

  it("ignores an invalid configured URL instead of crashing the page", () => {
    expect(resolvePublicBaseUrl("khong-phai-url", "http://localhost:5173"))
      .toEqual({ origin: "http://localhost:5173", source: "current" });
  });
});

describe("host checks", () => {
  it("detects loopback hosts", () => {
    expect(isLoopbackHost("localhost")).toBe(true);
    expect(isLoopbackHost("127.0.0.1")).toBe(true);
    expect(isLoopbackHost("[::1]")).toBe(true);
    expect(isLoopbackHost("192.168.1.61")).toBe(false);
  });

  it("detects private network hosts only inside RFC 1918 ranges", () => {
    expect(isPrivateNetworkHost("10.0.0.12")).toBe(true);
    expect(isPrivateNetworkHost("192.168.1.61")).toBe(true);
    expect(isPrivateNetworkHost("172.16.0.1")).toBe(true);
    expect(isPrivateNetworkHost("172.31.255.254")).toBe(true);
    expect(isPrivateNetworkHost("172.40.0.1")).toBe(false);
    expect(isPrivateNetworkHost("8.8.8.8")).toBe(false);
    expect(isPrivateNetworkHost("museum.example")).toBe(false);
    expect(isPrivateNetworkHost("192.168.1.999")).toBe(false);
  });
});
