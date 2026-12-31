"use client";

import dynamic from "next/dynamic";

const ProjectModelCanvas = dynamic(() => import("./ProjectModelCanvas"), { ssr: false });

export default ProjectModelCanvas;
