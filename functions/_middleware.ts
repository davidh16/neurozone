type Context = { request: Request; next: () => Promise<Response> }

export const onRequest = ({ request, next }: Context): Response | Promise<Response> => {
  const url = new URL(request.url)
  if (url.hostname === 'www.neurozone.hr') {
    url.hostname = 'neurozone.hr'
    url.protocol = 'https:'
    url.port = ''
    return Response.redirect(url.toString(), 301)
  }
  return next()
}
