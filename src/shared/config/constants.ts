export let host: string = `${document.location.protocol.slice(0, -1)}://${document.location.host.split(':')[0]}`

if (document.location.host.split(':')[1]) {
    const pagePort = document.location.host.split(':')[1]
    if (pagePort === '3000' || pagePort === '3001' || pagePort === '3002')
        host += ':8000'
    else
        host += ':7788'
} else
    host += ''

//export let host:string = 'http://83.222.9.213:7788'