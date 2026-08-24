import { describe, expect, it, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { DataTable, type DataTableColumn } from "./data-table";

interface Row {
  id: string;
  code: string;
  displayName: string;
}

const columns: DataTableColumn<Row>[] = [
  { key: "code", header: "Mã học sinh", render: (row) => row.code },
  { key: "displayName", header: "Họ tên", render: (row) => row.displayName },
];

const rows: Row[] = [
  { id: "1", code: "HS000123", displayName: "Nguyễn Văn An" },
  { id: "2", code: "HS000124", displayName: "Trần Thị Bình" },
];

describe("DataTable (student table)", () => {
  it("shows a skeleton while loading instead of the empty state", () => {
    render(<DataTable columns={columns} data={[]} rowKey={(r) => r.id} isLoading />);
    expect(screen.queryByText(/không có dữ liệu/i)).not.toBeInTheDocument();
  });

  it("shows the empty state when there is no data and it is not loading", () => {
    render(<DataTable columns={columns} data={[]} rowKey={(r) => r.id} emptyTitle="Không tìm thấy học sinh" />);
    expect(screen.getByText("Không tìm thấy học sinh")).toBeInTheDocument();
  });

  it("renders one row per record with the configured columns", () => {
    render(<DataTable columns={columns} data={rows} rowKey={(r) => r.id} />);
    expect(screen.getByText("HS000123")).toBeInTheDocument();
    expect(screen.getByText("Nguyễn Văn An")).toBeInTheDocument();
    expect(screen.getByText("HS000124")).toBeInTheDocument();
    expect(screen.getAllByRole("row")).toHaveLength(rows.length + 1); // + header row
  });

  it("invokes onRowClick with the clicked record", () => {
    const onRowClick = vi.fn();
    render(<DataTable columns={columns} data={rows} rowKey={(r) => r.id} onRowClick={onRowClick} />);
    fireEvent.click(screen.getByText("Nguyễn Văn An"));
    expect(onRowClick).toHaveBeenCalledWith(rows[0]);
  });
});
