"use client";
import { useRef, useState } from "react";
import classes from "./image-picker.css"; 




export default function ImagePicker({ label, name }) {
  const [pickedImage, setPickedImage] = useState(null);
  const imageInputRef = useRef();

  function handlePickClick() {
    if (imageInputRef.current) {
      imageInputRef.current.click();
    }
  }

  function handleImageChange(event) {
    const file = event.target.files[0];
    if (!file) return;

    const fileReader = new FileReader();
    fileReader.onload = () => {
      setPickedImage(fileReader.result); 
    };
    fileReader.readAsDataURL(file);
  }

  return (
    <div className={classes.picker}>
      <input
        className={classes.input}
        type="file"
        id={name}
        accept="image/png, image/jpeg"
        name={name}
        ref={imageInputRef}
        hidden
        onChange={handleImageChange} // <-- important
      />

      <button
        className={classes.button}
        type="button"
        onClick={handlePickClick}
      >
        {label || "Pick an Image"}
      </button>
    </div>
  );
}
