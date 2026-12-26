import QRCode from "qrcode";
import { useEffect, useState } from "react";
import { Icon } from "../../components/Icon";
import { day, date } from "./demo";
export function Daily({ now }: { now: number }) {
  const [src, setSrc] = useState("");
  const today = day(now);
  useEffect(() => {
    let active = true;
    QRCode.toDataURL(location.origin + location.pathname + "#/scan/" + today, {
      width: 540,
      margin: 3,
      color: { dark: "#102847" },
    }).then((url) => {
      if (active) setSrc(url);
    });
    return () => {
      active = false;
    };
  }, [today]);
  return (
    <section className="card qr">
      <div className="flex justify-between items-center">
        <h2>Daily gate QR</h2>
        <button onClick={() => print()} aria-label="Print demo QR">
          <Icon name="print" />
          Print
        </button>
      </div>
      <p>Demo · Main Gate · {date(now)}</p>
      {src && (
        <img width="172" height="172" src={src} alt="Demo gate QR for today" />
      )}
      <p className="flex justify-center items-center gap-2">
        <Icon name="clock" />
        Expires at midnight IST
      </p>
    </section>
  );
}
