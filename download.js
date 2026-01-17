//
//  Ordnance Survey Open Data downloader
//
//  This program is free software: you can redistribute it and/or modify it
//  under the terms of the GNU General Public License as published by the
//  Free Software Foundation, either version 3 of the License, or (at your
//  option) any later version.
//
//  This program is distributed in the hope that it will be useful, but
//  WITHOUT ANY WARRANTY; without even the implied warranty of
//  MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the GNU General
//  Public License for more details.
//
//  You should have received a copy of the GNU General Public License along
//  with this program. If not, see <https://www.gnu.org/licenses/>.
//
//  ©2021-2025 Peter Hicks
//

const axios = require('axios')
const fs = require('fs')
const log4js = require('log4js')

const config = readConfig();

const logger = log4js.getLogger();
logger.level = 'info';

logger.info('Starting OS OpenData Downloader v1.0')

syncProducts().then(() => {
    logger.info('Finished OS OpenData Downloader')
})

function readConfig() {

    let config_data = fs.readFileSync('config.json', 'utf-8')
    let user_config = JSON.parse(config_data)

    let new_config = {}

    if ('api_key' in user_config && user_config.api_key != '') {
        new_config.api_key = user_config.api_key
    } else {
        throw new Error('API key not defined')
    }

    if ('products' in user_config) {
        new_config.products = user_config.products
    } else {
        throw new Error('No products defined')
    }

    if ('os_api_root' in user_config) {
        new_config.os_api_root = user_config.os_api_root
    } else {
        let defaultApiRoot = 'https://api.os.uk/downloads/v1';
        logger.warn('OS API not defined - defaulting to ' + defaultApiRoot)
        new_config.os_api_root = defaultApiRoot
    }

    if ('data_path' in user_config) {
        new_config.data_path = user_config.data_path
    } else {
        let defaultDataPath = '/tmp';
        logger.warn('Data path not defined - defaulting to ' + defaultDataPath)
        new_config.data_path = defaultDataPath;
    }

    return new_config;

}

/**
 * Download a file and save to the local filesystem
 * @param url a remote URL
 * @param filename a local filename
 * @returns {Promise<unknown>}
 */
const downloadFile = (url, filename) =>

    axios(url, {
        headers: {key: config.api_key},
        responseType: 'stream'
    }).then(
        response =>
            new Promise((resolve, reject) => {
                    response.data
                        .pipe(fs.createWriteStream(filename))
                        .on('finish', () => {
                            resolve()
                        })
                        .on('error', e => reject(e));
                }
            )
    ).then(
        () => {
            logger.info('Finished download from ' + url);
        }
    );

/**
 * Check and download a product
 * @param product
 */
function downloadFiles(product) {

    try {

        let productUrl = config.os_api_root + '/products/' + product.id + '/downloads'
        logger.debug('Getting ' + productUrl)

        let product_details = product.id + ' at version ' + product.version;

        axios(productUrl, {headers: {key: config.api_key}})
            .then(downloadInfo => {

                    for (const download of downloadInfo.data) {

                        if (('area' in download && download.area === 'GB') && ('format' in download && (download.format === 'ESRI® Shapefile' || download.format === 'CSV'))) {

                            let targetFile = config.data_path + '/' + product.version + '-' + download.fileName;

                            if (fs.existsSync(targetFile)) {
                                logger.info('Already downloaded ' + product_details + ' from ' + download.url)
                            } else {
                                logger.info('Downloading ' + product_details + ' from ' + download.url)
                                downloadFile(download.url, targetFile).then(() => {
                                        logger.info('Finished downloading ' + product_details)
                                    }
                                )
                            }

                        }

                    }

                }
            );

    } catch (error) {
        console.error(error);
    }

}

/**
 * Download all interesting products
 * @returns {Promise<void>}
 */
async function syncProducts() {

    axios({
        url: config.os_api_root + '/products',
        headers: {key: config.api_key}
    }).then(productList => {

        for (const product of productList.data) {

            if (config.products.filter(e => e.name === product.id).length > 0) {
                logger.info('Checking product ' + product.name)
                downloadFiles(product)
            } else {
                logger.debug('Skipping product ' + product.name)
            }

        }

    })

}
