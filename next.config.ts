import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // @libsql/client는 서버에서만 동작하는 native 모듈
  serverExternalPackages: ["@libsql/client"],
};

export default nextConfig;
