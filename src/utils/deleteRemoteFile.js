import axios from "axios";

export const deleteRemoteFile = async (fileKey) => {
  try {
    await axios.delete(
      `https://client1.appsstaging.com:3019/delete/${fileKey}`,
      {
        headers: {
          Authorization: `Bearer ${process.env.UPLOAD_API_TOKEN}`,
        },
      }
    );

    console.log("Deleted remote file:", fileKey);
  } catch (err) {
    console.error("Failed to delete remote file:", err.message);
  }
};
