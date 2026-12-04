import ApiService from '@leavittsoftware/web/leavitt/api-service/api-service';
import { isDevelopment } from '@leavittsoftware/web/titanium/helpers/helpers';
import UserManager from './user-manager-service';

/**
 *  Calls api4's Testing feature (devapi4 in development). Its demo reads need Fruit Read Access; api4 accepts the api3-audience
 *  token UserManager signs in for.
 */
const api4UserService = new ApiService(UserManager);
api4UserService.baseUrl = isDevelopment ? 'https://devapi4.leavitt.com/' : 'https://api4.leavitt.com/';
api4UserService.addHeader('X-LGAppName', 'Testing');

Object.freeze(api4UserService);
export default api4UserService;
