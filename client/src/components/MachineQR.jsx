import React, { useState, useEffect, useRef } from "react";
import QR from "qrcode";
import { code } from "../utils/format.js";

function QRView({ m }) {
  const [url, U] = useState("");
  useEffect(() => {
    QR.toDataURL(code(m.id), { width: 320 }).then(U);
  }, []);
  return (
    <>
      <img src={url || undefined} alt={m.name} />
      <a className="primary" download={code(m.id) + ".png"} href={url}>
        Download QR · {code(m.id)}
      </a>
    </>
  );
}
function Scan({ found }) {
  const v = useRef(),
    [error, E] = useState("");
  useEffect(() => {
    let stop = false,
      c;
    import("@zxing/browser")
      .then(async ({ BrowserQRCodeReader }) => {
        if (stop) return;
        c = await new BrowserQRCodeReader().decodeFromVideoDevice(
          undefined,
          v.current,
          (r) => {
            if (r && !stop) found(r.getText());
          },
        );
        if (stop) c.stop();
      })
      .catch(() => E("Camera unavailable. Enter the machine ID below."));
    return () => {
      stop = true;
      c?.stop();
    };
  }, []);
  return error ? <p>{error}</p> : <video ref={v} muted playsInline />;
}

export { QRView, Scan };
