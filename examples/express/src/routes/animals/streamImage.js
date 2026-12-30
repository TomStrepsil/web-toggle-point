import { Readable } from "stream";
import { pipeline } from "stream/promises";
import UrlFetcher from "./api/urlFetcher.js";

const streamImage = async (response) => {
  const url = await new UrlFetcher().fetch();
  const imageResponse = await fetch(url);
  if (response.destroyed) {
    await imageResponse.body.cancel();
    return;
  }
  for (const header of ["Content-Type", "Content-Length"]) {
    response.setHeader(header, imageResponse.headers.get(header));
  }
  await pipeline(Readable.fromWeb(imageResponse.body), response);
};

export default streamImage;
