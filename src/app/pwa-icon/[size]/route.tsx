import { ImageResponse } from "next/og";

type IconSpec = {
  canvas: number;
  markRatio: number;
};

const ICON_SPECS: Record<string, IconSpec> = {
  "192": { canvas: 192, markRatio: 0.6 },
  "512": { canvas: 512, markRatio: 0.6 },
  "maskable-512": { canvas: 512, markRatio: 0.5 },
  apple: { canvas: 180, markRatio: 0.6 },
};

export function generateStaticParams(): Array<{ size: string }> {
  return Object.keys(ICON_SPECS).map((size) => ({ size }));
}

export async function GET(
  _request: Request,
  context: { params: Promise<{ size: string }> }
): Promise<Response> {
  const { size } = await context.params;
  if (!Object.hasOwn(ICON_SPECS, size)) {
    return new Response("Not Found", { status: 404 });
  }

  const spec = ICON_SPECS[size];
  const markSize = Math.round(spec.canvas * spec.markRatio);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#2632D9",
        }}
      >
        <svg
          width={markSize}
          height={markSize}
          viewBox="0 0 28 28"
          fill="none"
        >
          <path
            d="M3 10V5a2 2 0 0 1 2-2h5"
            stroke="#FFE14D"
            strokeWidth={2.5}
            strokeLinecap="round"
          />
          <path
            d="M18 3h5a2 2 0 0 1 2 2v5"
            stroke="#FFE14D"
            strokeWidth={2.5}
            strokeLinecap="round"
          />
          <path
            d="M25 18v5a2 2 0 0 1-2 2h-5"
            stroke="#FFE14D"
            strokeWidth={2.5}
            strokeLinecap="round"
          />
          <path
            d="M10 25H5a2 2 0 0 1-2-2v-5"
            stroke="#FFE14D"
            strokeWidth={2.5}
            strokeLinecap="round"
          />
          <circle cx={14} cy={14} r={3} fill="#FFE14D" />
        </svg>
      </div>
    ),
    {
      width: spec.canvas,
      height: spec.canvas,
    }
  );
}
