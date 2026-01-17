OS Open Data Downloader
=======================

This repository contains a Node.js script to download the latest version of sets of Ordnance Survey Open Data.  You can use this to ensure you get the latest OS Open Data products on a regular basis.

Usage
-----

To use it, enter your API key for the OS Downloads API in `config.json` under the `api_key` field.  If you don't already have an API key, follow these three really simple steps:

1. Sign up or log in to the OS Data Hub at https://osdatahub.os.uk/
2. Create a new project and add the OS Downloads API to it
3. Copy the Project API Key

Run `npm install` to install the dependencies, and then run `node ./download`.

Configuration
-------------

The configuration file, `config.json`, contains four straightforward configuration elements.

* `os_api_root` sets the URL used to call the API, and does not change often
* `api_key` is your Project API key used when you signed up
* `data_path` is the location where the files should be downloaded
* `products` is a list of maps containing the key `name` and the name of an OS Open Data product

Available products
------------------

To list the available OS Open Data products, use the following:

```
curl --header 'key: <YOUR-API-KEY>' --url https://api.os.uk/downloads/v1/products | jq
```

Replace `<YOUR-API-KEY>` with your API key!
