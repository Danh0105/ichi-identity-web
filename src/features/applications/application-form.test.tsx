import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ApplicationFormModal } from "./application-form";

describe("ApplicationFormModal SAML fields", () => {
  it("shows only public SAML configuration fields and switches launch-mode fields", async () => {
    const user = userEvent.setup();
    render(<ApplicationFormModal open onClose={vi.fn()} onSubmit={vi.fn()} />);

    await user.selectOptions(screen.getByLabelText("Loại tích hợp"), "SAML");

    expect(screen.getByText("Cấu hình SAML")).toBeInTheDocument();
    expect(screen.getByLabelText("Canva SP Entity ID")).toBeInTheDocument();
    expect(screen.getByLabelText("IdP-initiated SSO URL Name")).toBeInTheDocument();
    expect(screen.getByLabelText("RelayState")).toBeInTheDocument();
    expect(screen.getByLabelText("Miền email được phép")).toBeInTheDocument();
    expect(screen.queryByText(/private key/i)).not.toBeInTheDocument();
    expect(screen.queryByLabelText(/client secret/i)).not.toBeInTheDocument();
    expect(screen.queryByLabelText(/certificate/i)).not.toBeInTheDocument();

    await user.selectOptions(screen.getByLabelText("Chế độ khởi chạy"), "SP_INITIATED");

    expect(screen.getByLabelText("SP-initiated Login URL")).toBeInTheDocument();
    expect(screen.queryByLabelText("RelayState")).not.toBeInTheDocument();
    expect(screen.queryByLabelText("IdP-initiated SSO URL Name")).not.toBeInTheDocument();
  });
});
