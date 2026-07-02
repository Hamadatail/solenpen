import { useEffect, useRef } from "react";
import { AlertTriangle } from "lucide-react";
import type { DevicePreset } from "../types";

export function Preview({
  doc,
  device,
  compileError,
}: {
  doc: string;
  device: DevicePreset;
  compileError: string | null;
}) {
  const iframeRef = useRef<HTMLIFrameElement>(null);

  // Replace srcdoc on every run so scripts re-execute from a clean slate.
  useEffect(() => {
    const frame = iframeRef.current;
    if (!frame) return;
    frame.srcdoc = doc;
  }, [doc]);

  const sized = device.width > 0;

  return (
    <div className="preview">
      <div className={`preview-stage ${sized ? "sized" : ""}`}>
        <div
          className="preview-frame-wrap"
          style={
            sized
              ? { width: device.width, height: device.height, maxWidth: "100%", maxHeight: "100%" }
              : { width: "100%", height: "100%" }
          }
        >
          <iframe
            ref={iframeRef}
            className="preview-iframe"
            title="Live preview"
            sandbox="allow-scripts allow-modals allow-forms allow-popups allow-pointer-lock"
          />
        </div>
      </div>
      {compileError && (
        <div className="compile-error" role="alert">
          <AlertTriangle size={15} />
          <pre>{compileError}</pre>
        </div>
      )}
    </div>
  );
}
