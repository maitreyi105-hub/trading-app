import "./FeatureCarousel.css";
import { features } from "./features";

export default function FeatureCarousel() {
  return (
    <div className="carousel-container">
      <div className="carousel-track">
        {[...features, ...features].map((item, index) => (
          <div className="feature-card" key={index}>
            <div className="icon">{item.icon}</div>
            <h3>{item.title}</h3>
            <p>{item.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
