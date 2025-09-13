import React, { useState, useEffect, useRef } from "react";
import { DataTable } from "primereact/datatable";
import type { DataTableStateEvent } from "primereact/datatable";
import { Column } from "primereact/column";
import { OverlayPanel } from "primereact/overlaypanel";
import { FaChevronDown } from "react-icons/fa";
import "primereact/resources/themes/lara-light-indigo/theme.css";
import "primereact/resources/primereact.min.css";
import "primeicons/primeicons.css";

interface Artwork {
  id: number;
  title: string;
  place_of_origin: string;
  artist_display: string;
  inscriptions: string;
  date_start: number;
  date_end: number;
}

interface ApiResponse {
  data: Artwork[];
  pagination: {
    total: number;
    total_pages: number;
    current_page: number;
  };
}

const rowsPerPage = 12;

const ArtWorksTable: React.FC = () => {
  const [data, setData] = useState<Artwork[]>([]);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalRecords, setTotalRecords] = useState(0);
  const [selectedRows, setSelectedRows] = useState<Artwork[]>([]);
  const [inputNumber, setInputNumber] = useState<number | "">("");
  const [targetSelectCount, setTargetSelectCount] = useState<number | null>(
    null
  );
  const [autoFillEnabled, setAutoFillEnabled] = useState(false);

  const overlayRef = useRef<OverlayPanel>(null);

  const fetchArtworks = async (page: number) => {
    setLoading(true);
    try {
      const res = await fetch(
        `https://api.artic.edu/api/v1/artworks?page=${page}&limit=${rowsPerPage}`
      );
      const json: ApiResponse = await res.json();
      setData(json.data);
      setTotalRecords(json.pagination.total);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchArtworks(currentPage);
  }, [currentPage]);

  useEffect(() => {
    if (!autoFillEnabled || targetSelectCount == null) return;

    setSelectedRows((prev) => {
      const merged: Artwork[] = [];

      for (const row of [...prev, ...data]) {
        if (
          merged.length < targetSelectCount &&
          !merged.some((r) => r.id === row.id)
        ) {
          merged.push(row);
        }
      }

      return merged.slice(0, targetSelectCount);
    });
  }, [data, targetSelectCount, autoFillEnabled]);

  const handlePageChange = (e: DataTableStateEvent) => {
    const next = (e.page ?? 0) + 1;
    setCurrentPage(next);
  };

  const textBody = (text?: string, max = 50) =>
    text ? (text.length > max ? text.slice(0, max) + "…" : text) : "N/A";

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (typeof inputNumber !== "number" || inputNumber <= 0) return;
    setTargetSelectCount(inputNumber);
    setAutoFillEnabled(true);

    const newSelected: Artwork[] = [];
    for (const row of data) {
      if (newSelected.length < inputNumber) {
        newSelected.push(row);
      } else {
        break;
      }
    }

    setSelectedRows(newSelected);
    overlayRef.current?.hide();
  };

  const selectionHeader = (
    <div className="flex flex-row-reverse items-center gap-2">
      <button
        type="button"
        onClick={(e) => overlayRef.current?.toggle(e)}
        className="text-gray-600 hover:text-gray-800"
        aria-label="Select N rows"
      >
        <FaChevronDown size={14} />
      </button>

      <OverlayPanel ref={overlayRef}>
        <form onSubmit={handleSubmit} className="p-2 flex flex-col gap-2">
          <input
            type="number"
            min={1}
            value={inputNumber}
            onChange={(e) =>
              setInputNumber(e.target.value ? Number(e.target.value) : "")
            }
            placeholder="Select rows…"
            className="border rounded px-2 py-1 w-32 text-sm"
          />
          <button
            type="submit"
            className="bg-blue-600 text-white rounded px-2 py-1 text-sm"
          >
            Submit
          </button>
        </form>
      </OverlayPanel>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-7xl mx-auto px-4">
        <DataTable
          value={data}
          loading={loading}
          paginator
          lazy
          rows={rowsPerPage}
          totalRecords={totalRecords}
          first={(currentPage - 1) * rowsPerPage}
          onPage={handlePageChange}
          selectionMode="checkbox"
          dataKey="id"
          selection={selectedRows}
          onSelectionChange={(e) => {
            setAutoFillEnabled(false);
            setSelectedRows(e.value as Artwork[]);
          }}
          className="p-datatable-striped shadow rounded-lg"
          emptyMessage="No artworks found"
        >
          <Column selectionMode="multiple" />
          <Column header={selectionHeader} />
          <Column
            field="title"
            header="Title"
            body={(r) => textBody(r.title)}
          />
          <Column
            field="place_of_origin"
            header="Place of Origin"
            body={(r) => textBody(r.place_of_origin)}
          />
          <Column
            field="artist_display"
            header="Artist"
            body={(r) => textBody(r.artist_display)}
          />
          <Column
            field="inscriptions"
            header="Inscriptions"
            body={(r) => textBody(r.inscriptions)}
          />
          <Column field="date_start" header="Start Date" />
          <Column field="date_end" header="End Date" />
        </DataTable>
      </div>
    </div>
  );
};

export default ArtWorksTable;
