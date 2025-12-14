import video from "../assets/trad.mp4";

function VideoCard() {
  return (
    <div style={{
      marginRight:"40px",
      width: "500px",
      height:"500px",
      border: "1px solid #ddd",
      borderRadius: "12px",
      padding: "10px",
    }}>
      <video
        src={video}
        autoPlay
        loop
        muted
        playsInline
        controls={false}
        style={{
          width: "100%",
          borderRadius: "12px"
        }}
      />
      </div>
  );
}

export default VideoCard;
