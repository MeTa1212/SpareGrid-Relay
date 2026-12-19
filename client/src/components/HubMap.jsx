import React, { useRef, useState, useEffect } from "react";
import L from "leaflet";
import { sum } from "../utils/format.js";
import { Layers, Maximize2, MapPin } from "lucide-react";

function MapView({ d, large, open }) {
  const el = useRef(),
    [heat, H] = useState(false);
  useEffect(() => {
    const map = L.map(el.current, {
      scrollWheelZoom: large,
      zoomControl: false,
    });
    L.control.zoom({ position: "bottomright" }).addTo(map);
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution:
        '© <a href="https://openstreetmap.org/copyright">OpenStreetMap</a>',
    }).addTo(map);
    const pts = [];
    function pin(x, i, hub) {
      const pos = [x.lat, x.lng];
      pts.push(pos);
      const count = sum(
        d.stock.filter((a) => a.h === i),
        (a) => a.free,
      );
      if (heat && hub)
        L.circle(pos, {
          radius: Math.sqrt(count) * 140,
          color: "#009a70",
          fillOpacity: 0.32,
        }).addTo(map);
      const marker = L.marker(pos, {
        icon: L.divIcon({
          className: "",
          html:
            '<div class="pin ' +
            (hub ? "" : "dark") +
            '"><svg viewBox="0 0 24 24"><path d="' +
            (hub
              ? "M2 21V7L12 3 22 7V21H2ZM6 21V10H18V21M6 14H18M6 17H18"
              : "M3 21V3H7V13L14 9V13L21 9V21ZM7 17H9M12 17H14M17 17H19") +
            '"/></svg></div>',
          iconSize: [32, 32],
        }),
      }).addTo(map);
      marker.bindPopup(x.name + (hub ? " · " + count + " free units" : ""));
      if (hub || d.role === "factory")
        marker.bindTooltip(hub ? x.name : "Your factory", {
          permanent: large || el.current.clientWidth > 420,
          direction: !hub ? "bottom" : i === 1 ? "left" : "right",
          offset: !hub ? [0, 14] : [i === 1 ? -14 : 14, 0],
        });
    }
    d.hubs.forEach((x, i) => pin(x, i, true));
    d.factories.forEach((x, i) => {
      if (d.role === "admin" || i === d.id) pin(x, i, false);
    });
    map.fitBounds(pts, { padding: [30, 30] });
    const observer = new ResizeObserver(() => map.invalidateSize());
    observer.observe(el.current);
    return () => {
      observer.disconnect();
      map.remove();
    };
  }, [large, heat, d.stock.map((x) => x.free).join()]);
  return (
    <section className="panel map">
      <header>
        <h2>{large ? "Industrial network" : "Nearby hubs"}</h2>
        {large ? (
          <button onClick={() => H(!heat)} className={heat ? "selected" : ""}>
            <Layers />
            Stock heatmap
          </button>
        ) : (
          <button className="link" onClick={open}>
            Expand map <Maximize2 />
          </button>
        )}
      </header>
      <div ref={el} style={{ height: large ? "55vh" : 264 }} />
      <footer>
        <span>
          <i />
          Storage hub
        </span>
        <span>
          <i className="dark" />
          Factory
        </span>
        <span className="ml-auto">
          <MapPin />
          Nagpur, MH
        </span>
      </footer>
    </section>
  );
}

export { MapView };
