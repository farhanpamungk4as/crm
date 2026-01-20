import React, { useState } from "react";

type JsonValue = string | number | boolean | null | JsonObject | JsonValue[];
interface JsonObject {
  [key: string]: JsonValue;
}

interface Props {
  data: JsonValue;
  collapsed?: boolean;
  dark?: boolean;
  fontSize?: string;
}

export default function JsonViewer({
  data,
  collapsed = false,
  dark = false,
  fontSize = "12px",
}: Props) {
  return (
    <div style={{ fontFamily: "monospace", fontSize }}>
      <Node keyName={null} value={data} depth={0} collapsed={collapsed} dark={dark} />
    </div>
  );
}

function Node({
  keyName,
  value,
  depth,
  collapsed,
  dark,
}: {
  keyName: string | null;
  value: JsonValue;
  depth: number;
  collapsed: boolean;
  dark: boolean;
}) {
  const [isOpen, setIsOpen] = useState(!collapsed);

  const isObject = typeof value === "object" && value !== null && !Array.isArray(value);
  const isArray = Array.isArray(value);

  const toggle = () => {
    if (isObject || isArray) setIsOpen((prev) => !prev);
  };

  const colorKey = dark ? "#9CDCFE" : "#0451a5";
  const colorString = dark ? "#CE9178" : "#a31515";
  const colorNumber = dark ? "#B5CEA8" : "#098658";
  const colorBool = dark ? "#4FC1FF" : "#0000ff";
  const colorNull = dark ? "#C586C0" : "#800080";

  const indent = { marginLeft: depth * 16 };

  // primitive render
  if (!isObject && !isArray) {
    return (
      <div style={indent}>
        {keyName !== null && <span style={{ color: colorKey }}>{keyName}: </span>}

        {typeof value === "string" && <span style={{ color: colorString }}>"{value}"</span>}
        {typeof value === "number" && <span style={{ color: colorNumber }}>{value}</span>}
        {typeof value === "boolean" && <span style={{ color: colorBool }}>{String(value)}</span>}
        {value === null && <span style={{ color: colorNull }}>null</span>}
      </div>
    );
  }

  // object or array
  const entries = isArray ? value.map((v, i) => [i, v]) : Object.entries(value);
  const size = entries.length;

  return (
    <div style={indent}>
      {/* header */}
      <span onClick={toggle} style={{ cursor: "pointer", color: colorKey }}>
        {isOpen ? "▼" : "▶"} {keyName !== null ? keyName + ": " : ""}
      </span>

      <span>
        {isObject ? "{" : "["} {size > 0 && !isOpen && `… (${size})`}{" "}
      </span>

      {/* child */}
      {isOpen &&
        entries.map(([k, v]) => (
          <Node
            key={String(k)}
            keyName={String(k)}
            value={v}
            depth={depth + 1}
            collapsed={collapsed}
            dark={dark}
          />
        ))}

      {isOpen && <div>{isObject ? "}" : "]"}</div>}
    </div>
  );
}
