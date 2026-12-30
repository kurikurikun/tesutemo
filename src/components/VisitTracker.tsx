"use client";

import { useEffect } from "react";
import { firstVisit } from "@/lib/visit";

/** Notes the first page and source of a visit as soon as the site opens, on any page. Shows nothing. */
export default function VisitTracker() {
  useEffect(() => {
    firstVisit();
  }, []);
  return null;
}
