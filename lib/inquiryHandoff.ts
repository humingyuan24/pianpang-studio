"use client";

const STORAGE_KEY = "pianpang-inquiry-handoff-v1";

type InquiryHandoff = {
  prescribe?: string;
  order?: string;
  booking?: string;
  updatedAt?: number;
};

function read(): InquiryHandoff {
  if (typeof window === "undefined") return {};
  try {
    return JSON.parse(window.sessionStorage.getItem(STORAGE_KEY) || "{}") as InquiryHandoff;
  } catch {
    return {};
  }
}

function write(value: InquiryHandoff) {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ ...value, updatedAt: Date.now() }));
  } catch {
    // 隐私模式或存储受限时，跨页交接退化为当前页事件。
  }
}

export function rememberInquiryPatch(patch: Partial<InquiryHandoff>) {
  write({ ...read(), ...patch });
}

export function clearInquiryHandoff() {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
}

export type ConsumedInquiryHandoff = {
  brief: string;
  type?: string;
  source: "order" | "booking" | "mixed" | "prescribe" | "empty";
};

export function consumeInquiryHandoff(): ConsumedInquiryHandoff {
  const data = read();
  clearInquiryHandoff();

  const order = data.order?.trim();
  const booking = data.booking?.trim();
  let brief = "";
  let source: ConsumedInquiryHandoff["source"] = "empty";

  if (order && booking) {
    brief = `${order}\n\n${booking}`;
    source = "mixed";
  } else if (order) {
    brief = order;
    source = "order";
  } else if (booking) {
    brief = booking;
    source = "booking";
  }

  if (!brief && data.prescribe) source = "prescribe";

  return { brief, type: data.prescribe, source };
}

if (typeof window !== "undefined") {
  window.addEventListener("pianpang:prescribe", event => {
    const type = (event as CustomEvent<string>).detail;
    if (type) rememberInquiryPatch({ prescribe: type });
  });
  window.addEventListener("pianpang:order", event => {
    const text = (event as CustomEvent<string>).detail;
    if (text) rememberInquiryPatch({ order: text });
  });
  window.addEventListener("pianpang:booking", event => {
    const text = (event as CustomEvent<string>).detail;
    if (text) rememberInquiryPatch({ booking: text });
  });
}
