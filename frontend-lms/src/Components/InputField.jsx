// src/Components/InputField.jsx
import React from "react";
import "./InputField.css";

export function InputField({
  id, name, label, type = "text", value, onChange,
  placeholder, required = false, icon = null, ...props
}) {
  return (
    <div className="input-field">
      <label htmlFor={id} className="input-label gradient-text">{label}</label>
      <div className="input-row">
        {icon && <span className="input-icon">{icon}</span>}
        <input
          id={id}
          name={name}
          type={type}
          className="input-control"
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          required={required}
          {...props}
        />
      </div>
    </div>
  );
}
