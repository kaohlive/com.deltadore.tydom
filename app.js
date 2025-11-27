'use strict';

const Homey = require('homey');
const Tydom = require('./api/tydom-api');

class TydomApp extends Homey.App {

  /**
   * onInit is called when the app is initialized.
   */
  async onInit() {
    this.log('Tydom app has been initialized');

    // Get gateway settings from app settings
    const box_mac = this.homey.settings.get('box_mac') || '';
    const password = this.homey.settings.get('password') || '';
    const hostname = this.homey.settings.get('hostname') || '';

    // Validate settings
    if (!box_mac || !password || !hostname) {
      this.error('Tydom gateway settings not configured. Please configure in app settings.');
      this.error('Please go to Settings and enter your Tydom gateway MAC address, password, and IP address.');
      return;
    }

    this.log('Setup to the Tydom client');
    this._tydomClient = new Tydom.TydomAPI({box_mac, password, hostname});

    // Listen for settings changes
    this.homey.settings.on('set', (key) => {
      if (key === 'box_mac' || key === 'password' || key === 'hostname') {
        this.log('Settings changed, reinitializing Tydom client');
        const newBoxMac = this.homey.settings.get('box_mac');
        const newPassword = this.homey.settings.get('password');
        const newHostname = this.homey.settings.get('hostname');

        if (newBoxMac && newPassword && newHostname) {
          this._tydomClient = new Tydom.TydomAPI({
            box_mac: newBoxMac,
            password: newPassword,
            hostname: newHostname
          });
          this.log('Tydom client reinitialized with new settings');
        }
      }
    });
  }

  getClient()
  {
    return this._tydomClient;
  }
}

module.exports = TydomApp;

