// src/pages/Dashboard/Dashboard.jsx
import React, { useEffect, useState } from "react";
import Navbar from "../../Components/Navbar";
import Sidebar from "./Sidebar";
import "./Dashboard.css";
import ventaService from "../../api/venta.service";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
  BarChart,
  Bar,
  Legend,
} from "recharts";

export default function Dashboard() {
  const [summary, setSummary] = useState({
    totalSalesCount: 0,
    totalAmount: 0.0,
  });
  const [daily, setDaily] = useState([]);
  const [loading, setLoading] = useState(true);
  const [days, setDays] = useState(30); // cambiar si quieres
  const [topCourses, setTopCourses] = useState([]);

  useEffect(() => {
    let mounted = true;
    setLoading(true);

    Promise.all([
      ventaService.getAnalyticsSummary(),
      ventaService.getAnalyticsDaily(days),
      ventaService.getTopCourses(days, 6), // top 6
    ])
      .then(([sum, dailyData, top]) => {
        if (!mounted) return;

        setSummary(sum || { totalSalesCount: 0, totalAmount: 0 });

        // dailyData: array { day: "2025-11-22", count: 3, total: 129.0 }
        // convertimos day a formato corto para eje X
        const formatted = (dailyData || []).map((d) => ({
          ...d,
          dayLabel: new Date(d.day).toLocaleDateString(undefined, {
            month: "short",
            day: "numeric",
          }),
        }));
        setDaily(formatted);

        // Normalizar top courses (por si los campos vienen con nombres distintos)
        const normalized = (top || []).map((item) => {
          const cursoId = item.cursoId ?? item.courseId ?? item.id ?? null;
          const title = item.title ?? item.name ?? item.courseTitle ?? "—";
          const count = Number(item.count ?? item.cnt ?? item.sales ?? 0);
          const totalAmount = Number(
            item.totalAmount ?? item.total ?? item.sum ?? 0
          );
          return { cursoId, title, count, totalAmount };
        });
        setTopCourses(normalized);
      })
      .catch((err) => {
        console.error("Error cargando analytics:", err);
        setSummary({ totalSalesCount: 0, totalAmount: 0 });
        setDaily([]);
        setTopCourses([]);
      })
      .finally(() => mounted && setLoading(false));

    return () => {
      mounted = false;
    };
  }, [days]);

  return (
    <div className="dashboard-root">
      <Navbar />
      <div className="dashboard-body">
        <Sidebar active="dashboard" />

        <main className="dashboard-main">
          <div className="dashboard-header">
            <h1 className="dashboard-title">Métricas</h1>
            <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
              <label>Últimos</label>
              <select
                className="custom-select"
                value={days}
                onChange={(e) => setDays(Number(e.target.value))}
              >
                <option value={7}>7 días</option>
                <option value={14}>14 días</option>
                <option value={30}>30 días</option>
                <option value={90}>90 días</option>
              </select>
            </div>
          </div>

          <section className="dashboard-card">
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(3,1fr)",
                gap: 12,
              }}
            >
              <div className="stat-card">
                <div className="stat-number">
                  {summary.totalSalesCount ?? 0}
                </div>
                <div className="stat-label">Ventas totales</div>
              </div>
              <div className="stat-card">
                <div className="stat-number">
                  ${(summary.totalAmount ?? 0).toFixed(2)}
                </div>
                <div className="stat-label">Monto acumulado</div>
              </div>
              <div className="stat-card">
                <div className="stat-number">
                  {daily.reduce((acc, d) => acc + (d.count || 0), 0)}
                </div>
                <div className="stat-label">Ventas (periodo)</div>
              </div>
            </div>

            <div style={{ marginTop: 18 }}>
              {loading ? (
                <div>Loading chart...</div>
              ) : (
                <>
                  <div style={{ width: "100%", height: 320 }}>
                    <ResponsiveContainer>
                      <LineChart data={daily}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="dayLabel" />
                        <YAxis />
                        <Tooltip
                          formatter={(value) =>
                            typeof value === "number" ? value.toFixed(2) : value
                          }
                        />
                        <Line
                          type="monotone"
                          dataKey="total"
                          stroke="#3b82f6"
                          strokeWidth={2}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>     
                  <div className="courses-top" style={{ width: "100%", height: 300 }}>
                    <ResponsiveContainer>
                      <BarChart
                        // Layout por defecto es vertical
                        data={topCourses}
                        margin={{ top: 10, right: 20, left: 20, bottom: 10 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" />

                        {/* 2. Eje X: muestra los Títulos de los cursos */}
                        <XAxis
                          dataKey="title"
                          tick={{ fontSize: 12 }}
                          interval={0} // Intenta mostrar todas las etiquetas
                        />

                        {/* 3. Eje Y Izquierdo: Para el Monto ($) */}
                        <YAxis
                          yAxisId="left"
                          orientation="left"
                          stroke="#10b981"
                          label={{
                            value: "Precio ($)",
                            angle: -90,
                            position: "insideLeft",
                          }}
                        />

                        {/* 4. Eje Y Derecho: Para la Cantidad de Ventas */}
                        <YAxis
                          yAxisId="right"
                          orientation="right"
                          stroke="#3b82f6"
                          label={{
                            value: "Ventas",
                            angle: 90,
                            position: "insideRight",
                          }}
                        />

                        <Tooltip
                          formatter={(value, name) => {
                            if (name === "Monto" || name === "Monto ($)")
                              return [`$${Number(value).toFixed(2)}`, name];
                            return [value, name];
                          }}
                        />
                        <Legend />

                        {/* 5. Asignamos cada barra a su eje correspondiente con yAxisId */}
                        <Bar
                          yAxisId="right"
                          dataKey="count"
                          name="Ventas"
                          fill="#3b82f6"
                          barSize={30}
                        />
                        <Bar
                          yAxisId="left"
                          dataKey="totalAmount"
                          name="Monto ($)"
                          fill="#10b981"
                          barSize={30}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </>
              )}
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}
