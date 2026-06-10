import Badge from "@/components/ui/Badge";
import Surface from "@/components/ui/Surface";

const methodToneMap = {
  GET: "neutral",
  POST: "success",
  PUT: "warning",
  DELETE: "critical"
};

export default function RouteMatrix({ title, subtitle, routes }) {
  return (
    <Surface title={title} subtitle={subtitle}>
      <div className="route-list">
        {routes.map((route) => (
          <div key={`${route.method}-${route.path}`} className="route-row">
            <div className="route-row__header">
              <Badge variant={methodToneMap[route.method] || "neutral"}>{route.method}</Badge>
              <p className="route-name">{route.name}</p>
            </div>
            <code className="route-path">{route.path}</code>
            <p className="route-note">{route.note}</p>
          </div>
        ))}
      </div>
    </Surface>
  );
}
