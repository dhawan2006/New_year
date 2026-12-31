"use client";

import dynamic from "next/dynamic";

const HomeReliefCanvas = dynamic(() => import("./HomeReliefCanvas"), { ssr: false });

export default HomeReliefCanvas;
