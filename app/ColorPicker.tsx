"use client";

export const ColorPicker = ({
  colors,
  selectedColor,
}: {
  colors: Array<string>;
  selectedColor: string;
}) => {
  return (
    <div className="mt-12">
      <h2>
        COLOR: <span>{selectedColor}</span>
      </h2>
      {colors.map((color) => (
        <span
          className={`h-6 w-6 rounded-full`}
          style={{ backgroundColor: "#f00" }}
        ></span>
      ))}
    </div>
  );
};
