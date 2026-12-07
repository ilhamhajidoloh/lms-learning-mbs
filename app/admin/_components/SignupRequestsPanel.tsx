import React, { useState } from "react";
import { Search } from "lucide-react";
import { formatThaiShortDateTime } from "../../lib/date";
import { lg, panelStyle, btn, SectionHead } from "../../components/ledger";

export interface SignupRequest {
  id: string;
  email: string;
  username: string;
  displayName: string;
  requestedRole: "teacher" | "student";
  createdAt: number;
}

type ReviewHandler = (request: SignupRequest, action: "approve" | "reject") => void;

/** One pending request on a ledger line. Shared by the overview and the requests tab. */
export function RequestRow({
  request,
  index,
  onReview,
}: {
  request: SignupRequest;
  index: number;
  onReview: ReviewHandler;
}) {
  return (
    <div
      className="lg-row flex flex-wrap items-center gap-x-5 gap-y-3 px-6 py-3.5"
      style={{ borderBottom: `1px solid ${lg.lineSoft}` }}
    >
      <span className="num w-5 text-xs" style={{ color: lg.muted }}>
        {String(index + 1).padStart(2, "0")}
      </span>
      <div className="min-w-0 flex-[1_1_220px]">
        <div className="text-[15px] font-normal">
          {request.displayName}{" "}
          <span className="num text-xs" style={{ color: lg.muted }}>
            @{request.username}
          </span>
        </div>
        <div className="num mt-0.5 truncate text-xs" style={{ color: lg.muted }}>
          {request.email}
        </div>
      </div>
      <div className="w-[120px] text-[13px]" style={{ color: lg.ink2 }}>
        ขอเป็น{" "}
        <span className="font-medium" style={{ color: lg.ink }}>
          {request.requestedRole === "teacher" ? "ครูผู้สอน" : "นักเรียน"}
        </span>
      </div>
      <div className="num w-[112px] text-xs" style={{ color: lg.muted }}>
        {formatThaiShortDateTime(request.createdAt)}
      </div>
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => onReview(request, "reject")}
          className={btn.base}
          style={btn.ghost}
        >
          ปฏิเสธ
        </button>
        <button
          type="button"
          onClick={() => onReview(request, "approve")}
          className={btn.base}
          style={btn.primary}
        >
          อนุมัติ
        </button>
      </div>
    </div>
  );
}

export function RequestSkeleton({ rows = 3 }: { rows?: number }) {
  return (
    <>
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="px-6 py-4" style={{ borderBottom: `1px solid ${lg.lineSoft}` }}>
          <div className="h-4 w-1/2 rounded skeleton-text" />
          <div className="mt-2 h-3 w-1/3 rounded skeleton-text" />
        </div>
      ))}
    </>
  );
}

interface SignupRequestsPanelProps {
  requests: SignupRequest[];
  loading: boolean;
  onReview: ReviewHandler;
}

export function SignupRequestsPanel({ requests, loading, onReview }: SignupRequestsPanelProps) {
  const [filterQuery, setFilterQuery] = useState("");

  const q = filterQuery.toLowerCase().trim();
  const filteredRequests = requests.filter(
    (r) =>
      !q ||
      r.displayName.toLowerCase().includes(q) ||
      r.username.toLowerCase().includes(q) ||
      r.email.toLowerCase().includes(q)
  );

  return (
    <section style={panelStyle}>
      <SectionHead n={1} title="คำขอสมัครที่รออนุมัติ" meta={`${requests.length} รายการ`}>
        {requests.length > 0 && (
          <label
            className="flex min-h-9 flex-[0_1_280px] items-center gap-2 rounded px-2.5"
            style={{ border: `1px solid ${lg.line}` }}
          >
            <Search className="h-[15px] w-[15px] shrink-0" style={{ color: lg.muted }} />
            <input
              type="search"
              value={filterQuery}
              onChange={(e) => setFilterQuery(e.target.value)}
              aria-label="ค้นหาคำขอ"
              placeholder="ชื่อ, username หรืออีเมล"
              className="w-full bg-transparent text-sm outline-none"
              style={{ color: lg.ink }}
            />
          </label>
        )}
      </SectionHead>

      {loading ? (
        <RequestSkeleton />
      ) : requests.length === 0 ? (
        <p className="m-0 px-6 py-7 text-[15px]" style={{ color: lg.ink2 }}>
          ไม่มีคำขอค้าง{" "}
          <span className="num text-xs" style={{ color: lg.muted }}>
            · ∅
          </span>
        </p>
      ) : filteredRequests.length === 0 ? (
        <p className="m-0 px-6 py-7 text-[15px]" style={{ color: lg.ink2 }}>
          ไม่พบคำขอที่ตรงกับ “{filterQuery}”
        </p>
      ) : (
        filteredRequests.map((r, i) => <RequestRow key={r.id} request={r} index={i} onReview={onReview} />)
      )}
    </section>
  );
}
