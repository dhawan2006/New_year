"use client";

import dynamic from "next/dynamic";

const FooterSceneCanvas = dynamic(() => import("./FooterSceneCanvas"), { ssr: false });

export default FooterSceneCanvas;
