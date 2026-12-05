import wheel from '../assets/wheel.svg';
import rightCar from '../assets/rightcar.svg';
import leftCar from '../assets/leftcar.svg';
import logo from '../assets/logo.png';

export default function AuthLayout({ onSubmit, children }) {
  return (
    <div className="page">
      <img className="deco-wheel" src={wheel} alt="" />

      <main className="stage">
        <img className="logo" src={logo} alt="FE SEKTY - One Route . One Ride" />

        <form className="card" onSubmit={onSubmit} noValidate>
          {children}
        </form>
      </main>

      {/* Mobile: cars in a row under the card. 768px and up: fixed to the bottom corners. */}
      <div className="cars">
        <img className="car car-side" src={leftCar} alt="" />
        <img className="car car-front" src={rightCar} alt="" />
      </div>
    </div>
  );
}