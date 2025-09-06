import express from 'express';
import morgan from 'morgan';
import authRouter from './routes/auth.routes.js';
import { errorHandler, notFound } from './middleware/errorHandler.js';

const app = express();
app.use(express.json());
app.use(morgan('dev'));

app.get('/', (_req, res) => {
  res.json({ ok: true, service: 'Auth API' });
});

app.use('/auth', authRouter);


app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Servidor escuchando en http://localhost:${PORT}`);
});
