import { useEffect, useRef } from "react";

type Point = {
    x: number;
    y: number;
};

export default function DrawingCanvas() {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);

    const isDrawing = useRef(false);
    const points = useRef<Point[]>([]);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        ctx.lineWidth = 4;
        ctx.strokeStyle = "red";
        ctx.lineCap = "round";
        ctx.lineJoin = "round";

    }, []);

    function getPoint(e: PointerEvent, canvas: HTMLCanvasElement): Point {
        const rect = canvas.getBoundingClientRect();

        return {
            x: e.clientX - rect.left,
            y: e.clientY - rect.top,
        };
    }

    function draw() {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        const pts = points.current;

        if (pts.length < 3) return;

        const p0 = pts[pts.length - 3];
        const p1 = pts[pts.length - 2];
        const p2 = pts[pts.length - 1];


        const m1 = {
            x: (p0.x + p1.x) / 2,
            y: (p0.y + p1.y) / 2,
        };

        const m2 = {
            x: (p1.x + p2.x) / 2,
            y: (p1.y + p2.y) / 2,
        };

        ctx.beginPath();
        ctx.moveTo(m1.x, m1.y);

        ctx.quadraticCurveTo(p1.x, p1.y, m2.x, m2.y);

        ctx.stroke();
    }

    function handlePointerDown(e: PointerEvent) {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const point = getPoint(e, canvas);

        isDrawing.current = true;
        points.current = [point];

        canvas.setPointerCapture(e.pointerId);
    }

    function handlePointerMove(e: PointerEvent) {
        if (!isDrawing.current) return;

        const canvas = canvasRef.current;
        if (!canvas) return;

        const point = getPoint(e, canvas);

        points.current.push(point);

        draw();
    }

    function handlePointerUp() {
        isDrawing.current = false;
        points.current = [];
    }

    function clearCanvas() {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        ctx.clearRect(0, 0, canvas.width, canvas.height);

        points.current = [];
        isDrawing.current = false;
    }

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        canvas.addEventListener("pointerdown", handlePointerDown);
        canvas.addEventListener("pointermove", handlePointerMove);
        canvas.addEventListener("pointerup", handlePointerUp);
        canvas.addEventListener("pointercancel", handlePointerUp);

        return () => {
            canvas.removeEventListener("pointerdown", handlePointerDown);
            canvas.removeEventListener("pointermove", handlePointerMove);
            canvas.removeEventListener("pointerup", handlePointerUp);
            canvas.removeEventListener("pointercancel", handlePointerUp);
        };
    }, []);

    return (
        <div style={{ display: "flex", flexDirection: "column", margin: "auto" }}>
            <button onClick={clearCanvas} style={{ marginBottom: 10, width: "100px" }}>
                Clear
            </button>

            <canvas
                ref={canvasRef}
                width={900}
                height={500}
                    style={{
                        border: "1px solid #ddd",
                        touchAction: "none"
                    }}
                />
        </div>
    );
}
