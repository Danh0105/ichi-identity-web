import { simulateLatency } from "@/mocks/simulate";
import type { SsoStatus } from "@/types/sso";

export const ssoMockHandlers = {
  async getStatus(): Promise<SsoStatus> {
    return simulateLatency({
      enabled: true,
      configured: true,
      spEntityId: "google.com/a/kidoedu.vn",
      acsUrl: "https://www.google.com/a/kidoedu.vn/acs",
      signInUrl: "https://id.ichiskill.vn/realms/ichi/protocol/saml",
      signOutUrl: "https://id.ichiskill.vn/realms/ichi/protocol/saml",
      metadataUrl: "https://id.ichiskill.vn/realms/ichi/protocol/saml/descriptor",
      samlReachable: true,
      error: null,
    });
  },
};
