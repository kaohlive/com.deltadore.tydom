const { default: TydomClient } = require('tydom-client');
const tls = require('tls');
const crypto = require('crypto');

class TydomAPI {

    constructor(config) {
        process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';
        // Enable legacy SSL renegotiation for older Tydom bridges
        // This fixes the "unsafe legacy renegotiation disabled" error with OpenSSL 3.0+
        const originalCreateSecureContext = tls.createSecureContext;
        tls.createSecureContext = (options) => {
            const context = originalCreateSecureContext(options);
            context.context.setOptions(crypto.constants.SSL_OP_LEGACY_SERVER_CONNECT);
            return context;
        };
        this.client = new TydomClient(config);
        this.connected = false;
        this.client.on('connect', () => {
            this.connected = true;
        });
        this.client.on('disconnect', () => {
            this.connected = false;
        });
    }


    async connect()
    {
        this.socket = await this.client.connect();
    }

    async homeInfo()
    {
        // Get Tydom info
        if(!this.client.socket)
            this.socket = await this.client.connect();
        const info = await  this.client.get('/info');
        return info;
    }

    async devicesMeta()
    {
        //Get device meta data list
        if(!this.connected || !this.client.socket)
            this.socket = await this.client.connect();
        const devicesmeta = await this.client.get('/devices/meta');
        return devicesmeta;
    }

    async devicesCommands()
    {
        //Get device command list
        if(!this.connected || !this.client.socket)
            this.socket = await this.client.connect();
        const devicesmeta = await this.client.get('/devices/cmeta');
        return devicesmeta;
    }

    async devices()
    {
        //Get device list
        if(!this.connected || !this.client.socket)
            this.socket = await this.client.connect();
        const devicesmeta = await this.client.get('/devices/data');
        return devicesmeta;
    }

    async devicedata (deviceid)
    {
        //Get device data
        if(!this.connected || !this.client.socket)
            this.socket = await this.client.connect();
        const devicedata = await this.client.get('/devices/'+deviceid+'/endpoints/'+deviceid+'/data');
        return devicedata;
    }

    async devicecommand (deviceid, dataname, newvalue)
    {
        //Get device command data
        if(!this.connected || !this.client.socket)
            this.socket = await this.client.connect();
        await this.client.put('/devices/'+deviceid+'/endpoints/'+deviceid+'/data', [
            {
              name: dataname,
              value: newvalue
            }
          ]);
    }

    async devicerefresh (deviceid)
    {
        //Get device data
        if(!this.connected || !this.client.socket)
            this.socket = await this.client.connect();
        const devicedata = await this.client.post('/refresh/all');
        return devicedata;
    }
}

exports.socket = this.socket;
exports.TydomAPI = TydomAPI;