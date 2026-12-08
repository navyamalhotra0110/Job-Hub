export default function LoadingScreen() {
  return (
    <div
      style={{
        height: "100vh",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        background: "#FBF3E9",
        padding: "0 5vw",
        fontFamily: '"Segoe UI", Tahoma, Geneva, Verdana, sans-serif',
      }}
    >
      <style>{`
        @keyframes jobhubLoad {
          from { width: 0%; }
          to { width: 100%; }
        }
      `}</style>

      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: "20px",
          width: "100%",
          maxWidth: "380px",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "12px",
          }}
        >
          <img
            src={`${import.meta.env.BASE_URL}images/logo.png`}
            alt="JobHub Logo"
            style={{ width: "56px", height: "56px", objectFit: "contain" }}
          />
          <div
            style={{
              fontFamily: 'Georgia, "Times New Roman", serif',
              fontSize: "28px",
              fontWeight: "bold",
              color: "#C1440E",
              lineHeight: 1,
            }}
          >
            JobHub
          </div>
        </div>

        <h2
          style={{
            color: "#7A7267",
            fontSize: "18px",
            fontWeight: 500,
            textAlign: "center",
            margin: 0,
          }}
        >
          Loading...
        </h2>

        <div
          style={{
            width: "100%",
            maxWidth: "300px",
            height: "10px",
            background: "#EAE0D2",
            borderRadius: "20px",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              width: "0%",
              height: "100%",
              background: "linear-gradient(to right, #C1440E, #D4A373)",
              animation: "jobhubLoad 3s linear forwards",
            }}
          />
        </div>
      </div>
    </div>
  );
}