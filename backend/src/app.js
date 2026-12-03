import express from "express";
import cors from "cors";


const app= express(); //express app
app.use(express.json());

const allowedOrigins = [
	"http://localhost:5173",
	"https://portfolio-website-hglyuf5up-vigneshs-projects-ce61276c.vercel.app",
	"https://vigneshvenkatesan.vercel.app",
	process.env.FRONTEND_URL,
].filter(Boolean);

// Local dev can run on any port (Vite picks 5173, 5174, 5199, ...).
const isLocalOrigin = (origin) =>
	/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin);

app.use(
	cors({
		origin: (origin, callback) => {
			if (
				!origin ||
				isLocalOrigin(origin) ||
				allowedOrigins.includes(origin) ||
				(origin && origin.endsWith(".vercel.app"))
			) {
				return callback(null, true);
			}
			return callback(new Error("Not allowed by CORS"));
		},
		methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
		allowedHeaders: ["Content-Type"],
	})
);

app.get("/", (req, res) => {
	res.status(200).json({
		status: "ok",
		message: "Portfolio API is running",
	});
});


//routes import
import userRouter from "./routes/user.routes.js";
import portfolioRouter from "./routes/portfolio.routes.js";
import resumeRouter from "./routes/resume.routes.js";
import imageRouter from "./routes/image.routes.js";



//routes declaration

//http:://localhost:4000/api/v1/users/login
app.use("/api/v1/users", userRouter)
app.use("/api/v1/portfolio", portfolioRouter)
app.use("/api/v1/resume", resumeRouter)
app.use("/api/v1/images", imageRouter)


// Central error handler — always answer with JSON so clients
// (e.g. the admin cover-image upload) can read the failure reason.
app.use((error, req, res, next) => {
  console.error("Unhandled API error:", error);
  const status = error?.status || error?.statusCode || 500;
  res.status(status).json({
    message: error?.message || "Internal server error.",
  });
});

export default app;
