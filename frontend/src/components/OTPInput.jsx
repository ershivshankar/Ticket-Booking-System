import React from "react";
import OtpInput from "react-otp-input";

const OTPInput = ({ value, onChange, numInputs = 6 }) => {
  return (
    <OtpInput
      value={value}
      onChange={onChange}
      numInputs={numInputs}
      renderSeparator={<span>-</span>}
      renderInput={(props) => <input {...props} />}
      inputStyle={{
        width: "3rem",
        height: "3rem",
        margin: "0 0.5rem",
        fontSize: "2rem",
        borderRadius: "4px",
        border: "1px solid #ccc",
      }}
      focusStyle={{
        border: "1px solid #007bff",
        outline: "none",
      }}
    />
  );
};

export default OTPInput;