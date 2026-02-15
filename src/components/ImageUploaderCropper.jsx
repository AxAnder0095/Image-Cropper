import { useState, useCallback } from "react";
import { getCroppedImg } from "../utils/cropImage";
import Cropper from "react-easy-crop";
import "../styles/ImageUploaderCropper.scss";

export default function ImageUploaderCropper() {
    const [imageSrc, setImageSrc] = useState(null);
    const [crop, setCrop] = useState({ x: 0, y: 0 });
    const [zoom, setZoom] = useState(1);
    const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);
    const [finalImage, setFinalImage] = useState(null);

    const [isCropping, setIsCropping] = useState(false); // state to track if cropping is in progress

    const onCropComplete = useCallback((_, croppedPixels) => { // we only care about the cropped pixels, not the cropped area in percentages
        setCroppedAreaPixels(croppedPixels);
    }, []);

    const onSelectFile = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => {
            setImageSrc(reader.result);
            setIsCropping(true);   // 👈 open cropper
        };
    };


    const handleSave = async () => {
        const cropped = await getCroppedImg(imageSrc, croppedAreaPixels);
        setFinalImage(cropped);

        setIsCropping(false);   // 👈 auto close cropper
    };


    return (
        <div className="image-uploader-cropper" >
            <input type="file" accept="image/*" onChange={onSelectFile} />

            {imageSrc && isCropping && (
                <>
                    <div style={{ position: "relative", width: 500, height: 500 }}>
                        <Cropper
                            image={imageSrc}
                            crop={crop}
                            zoom={zoom}
                            aspect={1}      // square aspect ratio
                            onCropChange={setCrop}
                            onZoomChange={setZoom}
                            onCropComplete={onCropComplete} // get the cropped area pixels when cropping is done
                        />
                    </div>

                    <input
                        type="range" // zoom slider
                        min={1} // minimum zoom level
                        max={3}
                        step={0.1} // zoom step
                        value={zoom}
                        onChange={(e) => setZoom(e.target.value)}
                    />

                    <button onClick={handleSave}>Save Crop</button>
                </>
            )}

            {finalImage && (
                <>
                    <h3>Final Cropped Image:</h3>
                    <img
                        src={finalImage}
                        alt="cropped"
                        style={{ width: 150, height: 150, objectFit: "cover" }}
                    />
                    <div />
                    <a
                        href={finalImage}
                        download="cropped-image"
                        rel="noopener noreferrer"
                        target="_blank"
                        style={{ textDecoration: "none", padding: "1rem", backgroundColor: "#007bff", color: "white", borderRadius: "4px", display: "inline-block", marginTop: "1rem" }}
                    >Save Image</a>
                </>
            )}
        </div>
    );
}
