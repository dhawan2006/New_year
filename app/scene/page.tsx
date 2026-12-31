import Scene1 from "@/components/three/Scene1";
import Scene2 from "@/components/three/Scene2";
import Scene3 from "@/components/three/Scene3";

// The site's three.js scenes as our own react-three-fiber components (see components/three/).
export default function ScenePage() {
  return (
    <main style={{ background: "#111" }}>
      <section style={{ height: "100vh" }}>
        <Scene1 />
      </section>
      <section style={{ height: "100vh" }}>
        <Scene2 />
      </section>
      <section style={{ height: "100vh" }}>
        <Scene3 />
      </section>
    </main>
  );
}
