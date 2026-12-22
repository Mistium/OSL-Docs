/* www.osl-lang.org: sends every address to the same one on osl-lang.org. */
export default {
  fetch(request) {
    const url = new URL(request.url);
    url.protocol = "https:";
    url.hostname = "osl-lang.org";
    url.port = "";
    return Response.redirect(url.href, 301);
  },
};
