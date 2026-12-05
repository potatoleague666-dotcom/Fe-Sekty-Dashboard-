import wheel from "../../assets/wheel.png";
import carSide from "../../assets/car-side.png";
import carFront from "../../assets/car-front.png";

export default function Background({ children }) {
  return (
    <div className="relative flex min-h-dvh flex-col overflow-hidden bg-cream">
      <img
        src={wheel}
        alt=""
        className="pointer-events-none absolute top-0 right-0 w-[clamp(120px,14vw,200px)]"
      />

      <div className="relative z-10 flex flex-1 flex-col items-center justify-center px-4 py-6">
        {children}
      </div>

      {/* Mobile: cars sit in a row under the card. md and up: fixed to the bottom corners. */}
      <div className="pointer-events-none flex items-end justify-between px-3 pb-4 md:contents">
        <img
          src={carSide}
          alt=""
          className="w-[36vw] max-w-[200px] md:absolute md:bottom-[5%] md:left-[1.5%] md:w-[clamp(160px,24vw,345px)] md:max-w-none"
        />
        <img
          src={carFront}
          alt=""
          className="w-[30vw] max-w-[170px] md:absolute md:right-[2%] md:bottom-[5%] md:w-[clamp(140px,24vw,340px)] md:max-w-none"
        />
      </div>
    </div>
  );
}